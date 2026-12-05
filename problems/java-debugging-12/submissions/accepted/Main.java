import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int sum = 0;
        long rev = 0;
        for (int i = s.length() - 1; i >= 0; i--) {
            int d = s.charAt(i) - '0';
            sum += d;
            rev = rev * 10 + d;
        }
        System.out.println(sum);
        System.out.println(rev);
    }
}
