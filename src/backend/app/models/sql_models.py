from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base

# --- User Models ---

class Customer(Base):
    __tablename__ = "customers"
    customerID = Column('customerid', Integer, primary_key=True, index=True)
    firstName = Column('firstname', String(255), nullable=False, default="")
    lastName = Column('lastname', String(255), nullable=False, default="")
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(50), nullable=True)
    address = Column(Text, nullable=True)
    password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="customer")

    tickets = relationship("SupportTicket", back_populates="customer")
    notifications = relationship("Notification", back_populates="customer")

class SupportAgent(Base):
    __tablename__ = "supportagent"
    supportagentid = Column('supportagentid', Integer, primary_key=True, index=True)
    firstname = Column('firstname', String(255), nullable=False, default="")
    lastname = Column('lastname', String(255), nullable=False, default="")
    email = Column('email', String(255), unique=True, index=True, nullable=False)
    password = Column('password', String(255), nullable=False)
    specialization = Column('specialization', String(255), nullable=True)
    isactive = Column('isactive', Boolean, default=True)

    # Relationships
    tickets = relationship("SupportTicket", back_populates="agent", foreign_keys="SupportTicket.supportagentid")

# --- Support Models ---

class SupportTicket(Base):
    __tablename__ = "supportticket"
    ticketid = Column('ticketid', Integer, primary_key=True, index=True)
    customerid = Column('customerid', Integer, ForeignKey("customers.customerid"))
    supportagentid = Column('supportagentid', Integer, ForeignKey("supportagent.supportagentid"), nullable=True)
    issuedescription = Column('issuedescription', Text, nullable=False)
    createdat = Column('createdat', DateTime, server_default=func.now())
    resolvedat = Column('resolvedat', DateTime, nullable=True)
    status = Column('status', String(50), default="Open") # Use Enum in practice

    customer = relationship("Customer", back_populates="tickets")
    agent = relationship("SupportAgent", back_populates="tickets")
    attachments = relationship("Attachment", back_populates="ticket")
    ai_responses = relationship("AIResponse", back_populates="ticket")

# --- AI/Attachment Models ---

class Attachment(Base):
    __tablename__ = "attachments"
    attachmentID = Column('attachmentid', Integer, primary_key=True, index=True)
    ticketID = Column('ticketid', Integer, ForeignKey("supportticket.ticketid"))
    fileType = Column('filetype', String(50))
    filePath = Column('filepath', String(255))
    transcriptionText = Column('transcriptiontext', Text, nullable=True) # For audio/doc/image content

    ticket = relationship("SupportTicket", back_populates="attachments")

class AIResponse(Base):
    __tablename__ = "airesponses"
    responseID = Column('responseid', Integer, primary_key=True, index=True)
    ticketID = Column('ticketid', Integer, ForeignKey("supportticket.ticketid"))
    generatedText = Column('generatedtext', Text, nullable=False)
    confidenceScore = Column('confidencescore', Float, default=0.0)
    timestamp = Column('timestamp', DateTime, server_default=func.now())

    ticket = relationship("SupportTicket", back_populates="ai_responses")


class Notification(Base):
    __tablename__ = "notifications"
    notificationID = Column('notificationid', Integer, primary_key=True, index=True)
    customerID = Column('customerid', Integer, ForeignKey("customers.customerid"), nullable=False)
    title = Column('title', String(255), nullable=True)
    message = Column('message', Text, nullable=False)
    isRead = Column('isread', Boolean, default=False)
    createdAt = Column('createdat', DateTime, server_default=func.now())

    customer = relationship("Customer", back_populates="notifications")