package tutorial.lesson5.exercise;

@Permission("user:read")
@Permission("user:write")
public final class UserService extends BaseService {
    @Endpoint(method = "GET", path = "/users/{id}")
    @Permission("endpoint:read")
    public String findUser(@TypeHint("external-id") String id) {
        return "user " + id;
    }
}

