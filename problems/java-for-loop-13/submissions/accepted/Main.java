import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int x = Math.max(a, 2); x <= b; x++) {
            boolean prime = true;
            for (int d = 2; d * d <= x; d++)
                if (x % d == 0) {
                    prime = false;
                    break;
                }
            if (prime) sb.append(sb.length() > 0 ? " " : "").append(x);
        }
        System.out.println(sb.length() > 0 ? sb.toString() : "none");
    }
}
