import requests

url = "http://localhost:8000/api/posts/"
# Create a dummy image
with open("test_image.png", "wb") as f:
    f.write(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n\x2e\xe4\x00\x00\x00\x00IEND\xaeB`\x82")

# Get a token first (assuming testuser exists)
auth_url = "http://localhost:8000/api/auth/login/"
auth_response = requests.post(auth_url, json={"username": "testuser", "password": "testpass123"})
if auth_response.status_code == 200:
    token = auth_response.json()["access"]
    headers = {"Authorization": f"Bearer {token}"}
    files = {"image": open("test_image.png", "rb")}
    data = {"caption": "Test caption"}
    response = requests.post(url, headers=headers, files=files, data=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
else:
    print(f"Auth failed: {auth_response.text}")
