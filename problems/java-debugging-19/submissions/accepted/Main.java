import java.util.*;

public class Main {
    static Integer parse(String s) {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String s = sc.next();
            Integer v = parse(s);
            System.out.println(v == null ? "invalid" : "ok " + v);
        }
    }
}
