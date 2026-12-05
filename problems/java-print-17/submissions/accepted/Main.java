import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        String sa = String.valueOf(a), sb = "+" + b, ss = String.valueOf(a + b);
        int w = Math.max(sa.length(), Math.max(sb.length(), ss.length()));
        System.out.println(" ".repeat(w - sa.length()) + sa);
        System.out.println(" ".repeat(w - sb.length()) + sb);
        System.out.println("-".repeat(w));
        System.out.println(" ".repeat(w - ss.length()) + ss);
    }
}
