"""
Simple CUA Computer SDK script to open Edge browser, navigate to Yutori Scout, and fullscreen
"""
import os
import sys
import asyncio
from dotenv import load_dotenv
from computer import Computer

# Load environment variables
load_dotenv()

async def main(task_id: str = None):
    """Run the browser automation using Computer SDK
    
    Args:
        task_id: Scout task ID to navigate to (optional, can be passed as CLI arg)
    """
    
    # Get configuration from environment
    cua_api_key = os.getenv("CUA_API_KEY")
    sandbox_name = os.getenv("SANDBOX_NAME")
    os_type = os.getenv("OS_TYPE", "windows")
    
    if not cua_api_key:
        print("❌ Error: CUA_API_KEY not set in .env file")
        return
    
    if not sandbox_name:
        print("❌ Error: SANDBOX_NAME not set in .env file")
        return
    
    if not task_id:
        print("❌ Error: No task ID provided")
        print("Usage: python browser_agent.py <task_id>")
        return
    
    # Build Yutori Scout URL
    yutori_url = f"https://scouts.yutori.com/{task_id}"
    
    # Initialize computer connection
    print(f"🔌 Connecting to sandbox: {sandbox_name}")
    computer = Computer(
        os_type=os_type,
        provider_type="cloud",
        name=sandbox_name
    )
    
    try:
        # Connect to the sandbox
        await computer.run()
        print("✅ Connected to sandbox")
        
        print(f"\n🌐 Opening Edge and navigating to {yutori_url}")
        
        # Take initial screenshot to see desktop
        await computer.interface.screenshot()
        await asyncio.sleep(1)
        
        # Close Edge if it's already open
        print("🔄 Closing Edge if already open...")
        # Alt+F4 to close any active window (Edge if open)
        await computer.interface.press_key("alt+f4")
        await asyncio.sleep(0.5)
        # Press it again in case there are multiple windows
        await computer.interface.press_key("alt+f4")
        await asyncio.sleep(0.5)
        
        # Open Edge browser using Windows key + R (Run dialog)
        print("📝 Opening Run dialog...")
        await computer.interface.press_key("win")  # Windows key
        await asyncio.sleep(0.5)
        await computer.interface.type_text("msedge")
        await asyncio.sleep(0.5)
        await computer.interface.press_key("enter")
        await asyncio.sleep(4)  # Wait for Edge to open
        
        # Clear address bar and type the URL
        print(f"🔗 Navigating to {yutori_url}...")
        # Press Ctrl+L to focus address bar
        await computer.interface.press_key("ctrl+l")
        await asyncio.sleep(0.3)
        # Clear any existing text
        await computer.interface.press_key("ctrl+a")
        await asyncio.sleep(0.2)
        # Type the new URL
        await computer.interface.type_text(yutori_url)
        await asyncio.sleep(0.5)
        await computer.interface.press_key("enter")
        await asyncio.sleep(5)  # Wait for page to load
        
        # Press F11 to fullscreen
        print("🖥️  Entering fullscreen mode...")
        await computer.interface.press_key("f11")
        await asyncio.sleep(1)
        
        # Take final screenshot
        await computer.interface.screenshot()
        
        print("\n✅ Task completed!")
        print(f"   - Closed any existing Edge windows")
        print(f"   - Edge browser opened fresh")
        print(f"   - Navigated to {yutori_url}")
        print(f"   - Fullscreen mode activated")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    
    finally:
        # Disconnect from sandbox
        await computer.disconnect()
        print("🔌 Disconnected from sandbox")

if __name__ == "__main__":
    print("=" * 60)
    print("🌐 CUA Browser Automation - Edge + Yutori Scout + Fullscreen")
    print("=" * 60)
    
    # Get task ID from command line argument
    task_id = sys.argv[1] if len(sys.argv) > 1 else None
    
    if not task_id:
        print("\n❌ Error: Task ID is required")
        print("Usage: python browser_agent.py <task_id>")
        print("\nExample: python browser_agent.py abc123def456")
        sys.exit(1)
    
    print(f"📋 Task ID: {task_id}")
    asyncio.run(main(task_id))
