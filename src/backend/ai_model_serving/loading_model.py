from transformers import AutoTokenizer, AutoModelForCausalLM
import torch
import dotenv
dotenv.load_dotenv()

model_path = "D:/PythonProjects/LLM_Models/Qwen3-Omni-30B-A3B-Instruct"  # your local folder

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(model_path)

print("Loading model on CPU (this may take several minutes)...")
model = AutoModelForCausalLM.from_pretrained(
    model_path,
    device_map="cpu",         # Force CPU usage
    torch_dtype=torch.float16,
    low_cpu_mem_usage=True,
)

prompt = "Explain quantum computing in simple terms."
inputs = tokenizer(prompt, return_tensors="pt")

print("Generating...")
with torch.no_grad():
    outputs = model.generate(**inputs, max_new_tokens=100)

print("\n=== Output ===")
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
