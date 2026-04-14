package loaders

// import (
// 	"context"
// 	"time"

// 	"github.com/servotec/go-resources/pkg/models"
// 	"github.com/vikstrous/dataloadgen"
// )

// type Loaders struct {
// 	EmployeeLoader *dataloadgen.Loader[string, *models.Employee]
// 	// ClientLoader    *dataloadgen.Loader[string, *models.Client]
// }

// // NewLoaders instantiates data loaders for the middleware
// func NewLoaders() *Loaders {
// 	// define the data loadsqler

// 	return &Loaders{
// 		EmployeeLoader: dataloadgen.NewLoader(
// 			getEmployees,
// 			dataloadgen.WithWait(time.Millisecond),
// 		),
// 		// ClientLoader:    dataloadgen.NewLoader(ur.getClients, dataloadgen.WithWait(time.Millisecond)),
// 	}
// }

// func (l Loaders) GetEmployee(ctx context.Context, employeeID string) (*models.Employee, error) {
// 	return l.EmployeeLoader.Load(ctx, employeeID)
// }

// // GetEmployees returns many users by ids efficiently
// func (l Loaders) GetEmployees(ctx context.Context, employeeIDs []string) ([]*models.Employee, error) {
// 	return l.EmployeeLoader.LoadAll(ctx, employeeIDs)
// }
