"""
Manager Service - System Administration and Oversight

Provides functions for:
- User & Access Management (Agent CRUD, Permissions)
- Ticket Oversight (Escalation, Review)
- System Configuration (Tool Management)
- Performance & Reporting (Metrics, KPIs)
"""

from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
from app.models.sql_models import SupportAgent, SupportTicket, AIResponse, Customer
from app.core.security import get_password_hash


class ManagerService:
    def __init__(self, db: Session):
        self.db = db

    # ==================== USER & ACCESS MANAGEMENT ====================
    
    def create_agent(
        self, 
        firstname: str, 
        lastname: str, 
        email: str, 
        password: str,
        specialization: Optional[str] = None,
        is_active: bool = True
    ) -> SupportAgent:
        """
        Create a new support agent profile.
        
        Args:
            firstname: Agent's first name
            lastname: Agent's last name
            email: Agent's email address
            password: Agent's password (will be hashed)
            specialization: Agent's area of expertise
            is_active: Whether the agent is active
            
        Returns:
            Created SupportAgent record
        """
        hashed_password = get_password_hash(password)
        
        new_agent = SupportAgent(
            firstname=firstname,
            lastname=lastname,
            email=email,
            password=hashed_password,
            specialization=specialization,
            isactive=is_active
        )
        
        self.db.add(new_agent)
        self.db.commit()
        self.db.refresh(new_agent)
        
        return new_agent

    def get_agent(self, agent_id: int) -> Optional[SupportAgent]:
        """Retrieve a specific support agent by ID."""
        return self.db.query(SupportAgent).filter(
            SupportAgent.supportagentid == agent_id
        ).first()

    def get_all_agents(
        self, 
        skip: int = 0, 
        limit: int = 100,
        active_only: bool = False
    ) -> List[SupportAgent]:
        """
        Retrieve all support agents with pagination.
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            active_only: If True, only return active agents
            
        Returns:
            List of SupportAgent records
        """
        query = self.db.query(SupportAgent)
        
        if active_only:
            query = query.filter(SupportAgent.isactive == True)
        
        return query.offset(skip).limit(limit).all()

    def update_agent(
        self, 
        agent_id: int, 
        **kwargs
    ) -> Optional[SupportAgent]:
        """
        Update support agent profile.
        
        Args:
            agent_id: ID of the agent to update
            **kwargs: Fields to update (firstname, lastname, email, specialization, isactive)
            
        Returns:
            Updated SupportAgent record or None if not found
        """
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        
        # Update only provided fields
        allowed_fields = ['firstname', 'lastname', 'email', 'specialization', 'isactive']
        for key, value in kwargs.items():
            if key in allowed_fields and value is not None:
                setattr(agent, key, value)
        
        # Handle password separately if provided
        if 'password' in kwargs and kwargs['password']:
            agent.password = get_password_hash(kwargs['password'])
        
        self.db.commit()
        self.db.refresh(agent)
        
        return agent

    def delete_agent(self, agent_id: int) -> bool:
        """
        Delete (soft delete by deactivating) a support agent.
        
        Args:
            agent_id: ID of the agent to delete
            
        Returns:
            True if deleted successfully, False if not found
        """
        agent = self.get_agent(agent_id)
        if not agent:
            return False
        
        # Soft delete by deactivating
        agent.isactive = False
        self.db.commit()
        
        return True

    def assign_permissions(
        self, 
        agent_id: int, 
        permissions: List[str]
    ) -> Optional[SupportAgent]:
        """
        Assign or modify permissions for an agent.
        
        Note: This is a placeholder. In a real system, you'd have a separate
        Permission/Role table with many-to-many relationships.
        
        Args:
            agent_id: ID of the agent
            permissions: List of permission strings
            
        Returns:
            Updated SupportAgent or None if not found
        """
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        
        # For now, store permissions as a comma-separated string
        # In production, use a proper Role-Based Access Control (RBAC) system
        if hasattr(agent, 'permissions'):
            agent.permissions = ','.join(permissions)
            self.db.commit()
            self.db.refresh(agent)
        
        return agent

    # ==================== TICKET OVERSIGHT ====================
    
    def get_escalated_tickets(
        self, 
        skip: int = 0, 
        limit: int = 50
    ) -> List[SupportTicket]:
        """
        Retrieve tickets that have been escalated or need manager attention.
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of escalated SupportTicket records
        """
        return self.db.query(SupportTicket).filter(
            SupportTicket.status.in_(['Escalated', 'Pending Manager Review'])
        ).offset(skip).limit(limit).all()

    def get_all_tickets(
        self, 
        skip: int = 0, 
        limit: int = 100,
        status_filter: Optional[str] = None
    ) -> List[SupportTicket]:
        """
        Access and review all support tickets.
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            status_filter: Optional status to filter by
            
        Returns:
            List of SupportTicket records
        """
        query = self.db.query(SupportTicket)
        
        if status_filter:
            query = query.filter(SupportTicket.status == status_filter)
        
        return query.order_by(SupportTicket.createdat.desc()).offset(skip).limit(limit).all()

    def review_ai_responses(
        self, 
        ticket_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 50
    ) -> List[AIResponse]:
        """
        Access AIResponse logs for quality assurance and training.
        
        Args:
            ticket_id: Optional ticket ID to filter by
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of AIResponse records
        """
        query = self.db.query(AIResponse)
        
        if ticket_id:
            query = query.filter(AIResponse.ticketID == ticket_id)
        
        return query.order_by(AIResponse.timestamp.desc()).offset(skip).limit(limit).all()

    def assign_ticket_to_agent(
        self, 
        ticket_id: int, 
        agent_id: int
    ) -> Optional[SupportTicket]:
        """
        Assign or reassign a ticket to a specific agent.
        
        Args:
            ticket_id: ID of the ticket
            agent_id: ID of the agent to assign
            
        Returns:
            Updated SupportTicket or None if not found
        """
        ticket = self.db.query(SupportTicket).filter(
            SupportTicket.ticketid == ticket_id
        ).first()
        
        if not ticket:
            return None
        
        ticket.supportagentid = agent_id
        ticket.status = 'Assigned'
        self.db.commit()
        self.db.refresh(ticket)
        
        return ticket

    # ==================== SYSTEM CONFIGURATION ====================
    
    def configure_tool(
        self, 
        tool_name: str, 
        config: Dict[str, Any]
    ) -> bool:
        """
        Configure external tools used by LangChain/LangGraph agents.
        
        Note: This would typically interact with a SystemConfiguration table
        or external configuration management system.
        
        Args:
            tool_name: Name of the tool to configure
            config: Configuration dictionary (API keys, settings, etc.)
            
        Returns:
            True if configured successfully
        """
        # Placeholder implementation
        # In production, store in a SystemConfig table or environment variables
        
        # Example: Store API keys, enable/disable flags, etc.
        # self.db.execute("INSERT INTO system_config ...")
        
        return True

    def enable_tool(self, tool_name: str) -> bool:
        """Enable a specific tool for agent use."""
        return self.configure_tool(tool_name, {"enabled": True})

    def disable_tool(self, tool_name: str) -> bool:
        """Disable a specific tool for agent use."""
        return self.configure_tool(tool_name, {"enabled": False})

    # ==================== PERFORMANCE & REPORTING ====================
    
    def get_performance_metrics(
        self, 
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> Dict[str, Any]:
        """
        Generate comprehensive performance metrics and KPIs.
        
        Args:
            start_date: Start date for metrics period
            end_date: End date for metrics period
            
        Returns:
            Dictionary containing various KPIs
        """
        # Default to last 30 days if not specified
        if not end_date:
            end_date = datetime.utcnow()
        if not start_date:
            start_date = end_date - timedelta(days=30)
        
        # Query for metrics
        tickets_query = self.db.query(SupportTicket).filter(
            and_(
                SupportTicket.createdat >= start_date,
                SupportTicket.createdat <= end_date
            )
        )
        
        # Total ticket volume
        total_tickets = tickets_query.count()
        
        # Tickets by status
        status_distribution = self.db.query(
            SupportTicket.status,
            func.count(SupportTicket.ticketid)
        ).filter(
            and_(
                SupportTicket.createdat >= start_date,
                SupportTicket.createdat <= end_date
            )
        ).group_by(SupportTicket.status).all()
        
        # Average resolution time (for resolved tickets)
        resolved_tickets = tickets_query.filter(
            SupportTicket.status == 'Resolved'
        ).all()
        
        avg_resolution_time = None
        if resolved_tickets:
            resolution_times = [
                (ticket.resolvedat - ticket.createdat).total_seconds() / 3600  # in hours
                for ticket in resolved_tickets
                if ticket.resolvedat
            ]
            if resolution_times:
                avg_resolution_time = sum(resolution_times) / len(resolution_times)
        
        # Agent workload
        agent_load = self.db.query(
            SupportAgent.supportagentid,
            SupportAgent.firstname,
            SupportAgent.lastname,
            func.count(SupportTicket.ticketid).label('ticket_count')
        ).join(
            SupportTicket,
            SupportAgent.supportagentid == SupportTicket.supportagentid
        ).filter(
            and_(
                SupportTicket.createdat >= start_date,
                SupportTicket.createdat <= end_date
            )
        ).group_by(
            SupportAgent.supportagentid,
            SupportAgent.firstname,
            SupportAgent.lastname
        ).all()
        
        # AI confidence scores
        ai_responses = self.db.query(AIResponse).filter(
            and_(
                AIResponse.timestamp >= start_date,
                AIResponse.timestamp <= end_date
            )
        ).all()
        
        avg_confidence = None
        if ai_responses:
            confidence_scores = [resp.confidenceScore for resp in ai_responses if resp.confidenceScore]
            if confidence_scores:
                avg_confidence = sum(confidence_scores) / len(confidence_scores)
        
        return {
            "period": {
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat()
            },
            "ticket_metrics": {
                "total_volume": total_tickets,
                "status_distribution": {status: count for status, count in status_distribution},
                "average_resolution_time_hours": avg_resolution_time
            },
            "agent_metrics": {
                "agent_workload": [
                    {
                        "agent_id": agent_id,
                        "name": f"{firstname} {lastname}",
                        "ticket_count": count
                    }
                    for agent_id, firstname, lastname, count in agent_load
                ]
            },
            "ai_metrics": {
                "total_ai_responses": len(ai_responses),
                "average_confidence_score": avg_confidence
            }
        }

    def get_agent_performance(
        self, 
        agent_id: int,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> Dict[str, Any]:
        """
        Get performance metrics for a specific agent.
        
        Args:
            agent_id: ID of the agent
            start_date: Start date for metrics period
            end_date: End date for metrics period
            
        Returns:
            Dictionary containing agent-specific KPIs
        """
        if not end_date:
            end_date = datetime.utcnow()
        if not start_date:
            start_date = end_date - timedelta(days=30)
        
        agent = self.get_agent(agent_id)
        if not agent:
            return {"error": "Agent not found"}
        
        tickets = self.db.query(SupportTicket).filter(
            and_(
                SupportTicket.supportagentid == agent_id,
                SupportTicket.createdat >= start_date,
                SupportTicket.createdat <= end_date
            )
        ).all()
        
        resolved = [t for t in tickets if t.status == 'Resolved']
        avg_resolution = None
        if resolved:
            times = [(t.resolvedat - t.createdat).total_seconds() / 3600 
                     for t in resolved if t.resolvedat]
            if times:
                avg_resolution = sum(times) / len(times)
        
        return {
            "agent": {
                "id": agent.supportagentid,
                "name": f"{agent.firstname} {agent.lastname}",
                "specialization": agent.specialization
            },
            "period": {
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat()
            },
            "metrics": {
                "total_tickets": len(tickets),
                "resolved_tickets": len(resolved),
                "average_resolution_time_hours": avg_resolution,
                "resolution_rate": len(resolved) / len(tickets) if tickets else 0
            }
        }
