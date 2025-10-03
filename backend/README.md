# README - Library Manager Backend


Set the Ruby version following the `.ruby-version` file. 

Install the dependencies, configure, seed the database: 

```sh
bundle 
bin/rails db:drop db:create db:migrate db:seed
```

Then, start the application
```sh
rails s -p 5000
```

Check the credentials to login in the seed file, located in `db/seeds.rb`