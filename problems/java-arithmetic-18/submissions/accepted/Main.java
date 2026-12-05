import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        long m = sc.nextLong(), r = 0;
        int r3 = 0, r9 = 0, r11 = 0;
        for (char c : s.toCharArray()) {
            int d = c - '0';
            r = (r * 10 + d) % m;
            r3 = (r3 * 10 + d) % 3;
            r9 = (r9 * 10 + d) % 9;
            r11 = (r11 * 10 + d) % 11;
        }
        System.out.println(r);
        System.out.println(r3 == 0 ? "yes" : "no");
        System.out.println(r9 == 0 ? "yes" : "no");
        System.out.println(r11 == 0 ? "yes" : "no");
    }
}
