import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int sum = a + b + c;
        double avg = sum / 3.0;
        int maxv = Math.max(a, Math.max(b, c)), minv = Math.min(a, Math.min(b, c));
        System.out.printf("%d %.2f %d%n", sum, avg, maxv - minv);
    }
}
