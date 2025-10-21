from transformers import AutoTokenizer
from auto_gptq import AutoGPTQForCausalLM
import torch

model_path = "D:/PythonProjects/LLM_Models/Qwen3-Omni-30B-A3B-Instruct-4bit"
tokenizer = AutoTokenizer.from_pretrained(model_path)

model = AutoGPTQForCausalLM.from_quantized(model_path, device_map="cpu")

prompt = "Explain AI in one paragraph."
inputs = tokenizer(prompt, return_tensors="pt")
with torch.no_grad():
    output = model.generate(**inputs, max_new_tokens=80)

print(tokenizer.decode(output[0], skip_special_tokens=True))
