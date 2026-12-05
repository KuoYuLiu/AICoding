import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            String s = sc.next();
            int sum = 0, n = s.length();
            for (int i = 0; i < n; i++) {
                int d = s.charAt(n - 1 - i) - '0';
                if (i % 2 == 1) {
                    d *= 2;
                    if (d > 9) d -= 9;
                }
                sum += d;
            }
            if (sum % 10 != 0) {
                System.out.println("invalid");
                continue;
            }
            int two = Integer.parseInt(s.substring(0, 2));
            String org = s.charAt(0) == '4' ? "VISA" : (two >= 51 && two <= 55) ? "MASTER" : (two == 34 || two == 37) ? "AMEX" : "OTHER";
            System.out.println("valid " + org);
        }
    }
}
