package tutorial.lesson5.demo;

@Audited("controller-audit")
@Role("user")
@Role("admin")
public class ApiController {
    @Trace("create-user")
    @Route(method = "POST", path = "/users")
    public String createUser(@NonBlank String name) {
        return "created " + name;
    }
}

