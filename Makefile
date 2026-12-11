REGISTRY ?= zot.ttl.astergaze.com
TAG      ?= latest
PLATFORM ?= linux/amd64
BACKEND_IMAGE  ?= $(REGISTRY)/centralize-directory-backend:$(TAG)
FRONTEND_IMAGE ?= $(REGISTRY)/centralize-directory-frontend:$(TAG)

.PHONY: build build-backend build-frontend push push-backend push-frontend

build: build-backend build-frontend
push: push-backend push-frontend

build-backend:
	docker build --platform $(PLATFORM) -t $(BACKEND_IMAGE) backend

build-frontend:
	docker build --platform $(PLATFORM) -t $(FRONTEND_IMAGE) frontend

push-backend: build-backend
	docker push $(BACKEND_IMAGE)

push-frontend: build-frontend
	docker push $(FRONTEND_IMAGE)
