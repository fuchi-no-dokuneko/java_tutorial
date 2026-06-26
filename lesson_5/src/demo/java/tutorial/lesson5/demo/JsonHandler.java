package tutorial.lesson5.demo;

public final class JsonHandler implements RequestHandler {
    @Override
    public String handle(String name) {
        return "{\"message\":\"hello " + name + "\"}";
    }
}

