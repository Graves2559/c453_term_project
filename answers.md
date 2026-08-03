1. An in-memory API does not preserve the data between different intilizations. Also a database backed API allows for all servers running to have access to all of the data between mutliple concurrent or past server instances.
2. It allows for you to declutter your server file and vastly improves its readablity. Another benefit is that it makes debugging and updating much easier as instead of changing multiple instances of the same block, the developer only has to update one instance.
3. I used 200 for a generic success code because it is the default and I used 201 for a succesful task creation. For invalid user input I used 400 for a invalid request and 404 for a valid input that does not exist. Finally I used 500 for a server error. 
4. It will return a 404 error back to the client along with the error message: "Task not found".
5. In another class I had already set up a Postgres server on port 5432 in another class and it took me a while to reconize it and disable that container.

1. Authentication proves who you are, authorization is what access you have.
2. Because malicious actors with access to passwords allows them to access admin accounts and collect client data to sell.
3. I included userId, email and role. 
UserId: in order to identify the caller for ownership checks. 
email: is used to have a consitent way to identify users. 
role: is used to help the API identify the user's Authentication without having to access the database.
4. 401 is used for an authentication error and 403 is used for an authorization one.
5. The admin check is performed in authorize.ts(1-13) and the ownership checks are in projectService.ts(1-65) and taskService.ts(1-95).
6. Since my database is in 3NF, they are all linked by foreign keys. Projects have the key owner_id for users(id), and tasks have a project_id foreign key to projects(id) plus an optional assigned_to foreign key to users(id). 
7. The hardest part was making sure the API returns the right status code for the right failure. That required pushing ownership checks into the service layer instead of leaving them scattered in route handlers, especially for project/task access and the admin-only user listing.