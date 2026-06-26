package tutorial.lesson5.demo;

@Getter
public final class Account {
    @Setter
    private String displayName;

    public Account(String displayName) {
        this.displayName = displayName;
    }

    public String displayName() {
        return displayName;
    }

    public void changeDisplayName(String displayName) {
        this.displayName = displayName;
    }
}

