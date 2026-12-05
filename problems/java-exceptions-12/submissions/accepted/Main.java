import java.util.*;

public class Main {
    static int toMinutes(String s) {
        if (!s.matches("\\d\\d:\\d\\d")) throw new IllegalArgumentException("invalid time: " + s);
        int h = Integer.parseInt(s.substring(0, 2)), m = Integer.parseInt(s.substring(3));
        if (h > 23 || m > 59) throw new IllegalArgumentException("invalid time: " + s);
        return h * 60 + m;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        try {
            int x = toMinutes(a);
            int y = toMinutes(b);
            System.out.println(y - x);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
