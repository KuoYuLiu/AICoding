import java.util.*;

public class Main {
    static int readScore(String s) {
        int v = Integer.parseInt(s);
        if (v < 1 || v > 100) throw new IllegalArgumentException("out of range");
        return v;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNext()) {
            String s = sc.next();
            try {
                System.out.println("got " + readScore(s));
                return;
            } catch (IllegalArgumentException e) {
                System.out.println("try again");
            }
        }
        System.out.println("gave up");
    }
}
