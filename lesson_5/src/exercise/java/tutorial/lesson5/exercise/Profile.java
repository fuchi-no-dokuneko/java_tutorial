package tutorial.lesson5.exercise;

@AutoGetter
public final class Profile {
    @AutoSetter
    private String nickname;

    public Profile(String nickname) {
        this.nickname = nickname;
    }

    public String nickname() {
        return nickname;
    }

    public void changeNickname(String nickname) {
        this.nickname = nickname;
    }
}

