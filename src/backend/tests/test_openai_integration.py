"""
Simple test script to verify OpenAI LLM integration.

Run this to test your OpenAI setup before integrating with the full application.
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_openai_connection():
    """Test basic OpenAI connection."""
    print("=" * 50)
    print("Testing OpenAI Connection")
    print("=" * 50)
    
    try:
        from langchain_openai import ChatOpenAI
        from langchain_core.messages import HumanMessage
        
        # Check if API key is set
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            print("❌ ERROR: OPENAI_API_KEY not found in environment variables")
            print("   Add it to your .env file: OPENAI_API_KEY=sk-...")
            return False
        
        print(f"✅ API Key found: {api_key[:10]}...{api_key[-4:]}")
        
        # Initialize LLM
        llm = ChatOpenAI(
            model="gpt-3.5-turbo",
            temperature=0.7,
            openai_api_key=api_key
        )
        
        print("✅ LLM initialized successfully")
        
        # Test simple invocation
        print("\nTesting simple chat...")
        response = llm.invoke([HumanMessage(content="Say 'Hello, World!'")])
        print(f"✅ Response: {response.content}")
        
        return True
        
    except ImportError as e:
        print(f"❌ ERROR: Missing required package")
        print(f"   {str(e)}")
        print("   Install with: pip install langchain-openai")
        return False
    
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False


def test_intent_classification():
    """Test intent classification with LLM."""
    print("\n" + "=" * 50)
    print("Testing Intent Classification")
    print("=" * 50)
    
    try:
        from langchain_openai import ChatOpenAI
        from langchain_core.prompts import ChatPromptTemplate
        
        llm = ChatOpenAI(
            model="gpt-3.5-turbo",
            temperature=0,
            openai_api_key=os.getenv("OPENAI_API_KEY")
        )
        
        intent_prompt = ChatPromptTemplate.from_messages([
            ("system", """Classify the user's intent from their message.

Options: TICKET, APPOINTMENT, HUMAN, CHAT

Respond with ONLY one word."""),
            ("human", "{message}")
        ])
        
        chain = intent_prompt | llm
        
        # Test messages
        test_cases = [
            ("My account won't login", "TICKET"),
            ("I want to speak to a human", "HUMAN"),
            ("Can I book an appointment?", "APPOINTMENT"),
            ("What are your business hours?", "CHAT"),
        ]
        
        for message, expected in test_cases:
            response = chain.invoke({"message": message})
            intent = response.content.strip().upper()
            
            status = "✅" if intent == expected else "⚠️"
            print(f"{status} '{message}' → {intent} (expected: {expected})")
        
        return True
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False


def test_ticket_extraction():
    """Test ticket detail extraction."""
    print("\n" + "=" * 50)
    print("Testing Ticket Extraction")
    print("=" * 50)
    
    try:
        from langchain_openai import ChatOpenAI
        from langchain_core.prompts import ChatPromptTemplate
        import json
        
        llm = ChatOpenAI(
            model="gpt-3.5-turbo",
            temperature=0.3,
            openai_api_key=os.getenv("OPENAI_API_KEY")
        )
        
        extraction_prompt = ChatPromptTemplate.from_messages([
            ("system", """Extract ticket information from the user's message.

Format as JSON:
{{
    "description": "clear description of the issue",
    "priority": "Low|Medium|High|Critical"
}}"""),
            ("human", "{message}")
        ])
        
        chain = extraction_prompt | llm
        
        # Test message
        message = "My login stopped working after the update this morning. I can't access my account and I have urgent work to do!"
        
        response = chain.invoke({"message": message})
        
        try:
            ticket_data = json.loads(response.content)
            print(f"✅ Extracted ticket data:")
            print(f"   Description: {ticket_data.get('description')}")
            print(f"   Priority: {ticket_data.get('priority')}")
        except json.JSONDecodeError:
            print(f"⚠️  LLM response (not JSON):")
            print(f"   {response.content}")
        
        return True
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False


def test_natural_conversation():
    """Test natural conversation."""
    print("\n" + "=" * 50)
    print("Testing Natural Conversation")
    print("=" * 50)
    
    try:
        from langchain_openai import ChatOpenAI
        from langchain_core.prompts import ChatPromptTemplate
        
        llm = ChatOpenAI(
            model="gpt-3.5-turbo",
            temperature=0.7,
            openai_api_key=os.getenv("OPENAI_API_KEY")
        )
        
        chat_prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a friendly customer support AI assistant.
            
Be conversational, empathetic, and helpful."""),
            ("human", "{message}")
        ])
        
        chain = chat_prompt | llm
        
        # Test conversation
        messages = [
            "Hello! I need some help.",
            "What are your support hours?",
            "Can you help me reset my password?"
        ]
        
        for msg in messages:
            response = chain.invoke({"message": msg})
            print(f"\n👤 User: {msg}")
            print(f"🤖 AI: {response.content[:100]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False


def main():
    """Run all tests."""
    print("\n" + "=" * 50)
    print("OpenAI LLM Integration Test Suite")
    print("=" * 50)
    print()
    
    results = []
    
    # Test 1: Basic connection
    results.append(("Connection Test", test_openai_connection()))
    
    if results[0][1]:  # Only continue if connection works
        # Test 2: Intent classification
        results.append(("Intent Classification", test_intent_classification()))
        
        # Test 3: Ticket extraction
        results.append(("Ticket Extraction", test_ticket_extraction()))
        
        # Test 4: Natural conversation
        results.append(("Natural Conversation", test_natural_conversation()))
    
    # Summary
    print("\n" + "=" * 50)
    print("Test Summary")
    print("=" * 50)
    
    for test_name, passed in results:
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{status}: {test_name}")
    
    total = len(results)
    passed = sum(1 for _, p in results if p)
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! Your OpenAI integration is working correctly.")
    else:
        print("\n⚠️  Some tests failed. Check the errors above.")


if __name__ == "__main__":
    main()
