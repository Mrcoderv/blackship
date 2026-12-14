package privatecourse

import (
	"context"
	"encoding/json"
	"testing"

	"common"
	port "directory/port/course_port"
	"mapper/rest_mapper"
	"models"
)

type courseControllerStub struct {
	createInput  port.CreateInput
	updateInput  port.UpdateInput
	deleteViewer models.Viewer
}

func (s *courseControllerStub) Create(_ context.Context, in port.CreateInput) (*models.Course, error) {
	s.createInput = in
	return &models.Course{ID: "course-id"}, nil
}

func (s *courseControllerStub) Get(context.Context, models.Viewer, string) (*models.Course, error) {
	return &models.Course{ID: "course-id"}, nil
}

func (s *courseControllerStub) Search(context.Context, models.Viewer, models.CourseFilter) (*port.ListResult, error) {
	return &port.ListResult{}, nil
}

func (s *courseControllerStub) Update(_ context.Context, in port.UpdateInput) (*models.Course, error) {
	s.updateInput = in
	return &models.Course{ID: in.ID}, nil
}

func (s *courseControllerStub) SetPrivate(context.Context, models.Viewer, string, string, json.RawMessage) error {
	return nil
}

func (s *courseControllerStub) Publish(context.Context, models.Viewer, string) error { return nil }

func (s *courseControllerStub) Delete(_ context.Context, viewer models.Viewer, _ string) error {
	s.deleteViewer = viewer
	return nil
}

func (s *courseControllerStub) FilterOptions(context.Context, models.Viewer, string) ([]string, []string, error) {
	return nil, nil, nil
}

func TestCasdoorAdminCanUseCourseMutationsWithoutEnterpriseHeader(t *testing.T) {
	service := &courseControllerStub{}
	controller := &Controller{svc: service}
	ctx := models.WithActor(context.Background(), models.Actor{IsAdmin: true})

	create := &common.Request[rest_mapper.CreateCourseBody]{
		EnterpriseHeader: common.EnterpriseHeader{EnterpriseID: "ENT1"},
	}
	if _, err := controller.HandleCreateCourse(ctx, create); err != nil {
		t.Fatalf("admin create: %v", err)
	}
	if !service.createInput.Viewer.IsPlatform || service.createInput.Viewer.EnterpriseID != "" {
		t.Fatalf("admin create viewer = %+v, want platform scope with no enterprise ID", service.createInput.Viewer)
	}

	update := &common.RequestWithIDPath[rest_mapper.UpdateCourseBody]{
		EnterpriseHeader: common.EnterpriseHeader{EnterpriseID: "ENT1"},
		ID:               "course-id",
	}
	if _, err := controller.HandleUpdateCourse(ctx, update); err != nil {
		t.Fatalf("admin update: %v", err)
	}
	if !service.updateInput.Viewer.IsPlatform || service.updateInput.Viewer.EnterpriseID != "ENT1" {
		t.Fatalf("admin update viewer = %+v, want platform access and record owner ID", service.updateInput.Viewer)
	}

	delete := &common.RequestWithIDPathOnly{
		ID: "course-id",
	}
	if _, err := controller.HandleDeleteCourse(ctx, delete); err != nil {
		t.Fatalf("admin delete: %v", err)
	}
	if !service.deleteViewer.IsPlatform {
		t.Fatalf("admin delete viewer = %+v, want platform access", service.deleteViewer)
	}
}
