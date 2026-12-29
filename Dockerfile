# Chạy giao diện web: docker build -t binh-phap-ai . && docker run -p 8000:8000 binh-phap-ai
FROM python:3.12-slim
WORKDIR /app
COPY binh_phap_ai ./binh_phap_ai
COPY scenarios ./scenarios
EXPOSE 8000
CMD ["python", "-m", "binh_phap_ai", "web", "--host", "0.0.0.0", "--port", "8000"]
