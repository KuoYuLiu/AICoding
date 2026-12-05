import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int h = sc.nextInt(), m = sc.nextInt();
        double hour = (h % 12) * 30 + m * 0.5, minute = m * 6;
        double d = Math.abs(hour - minute);
        if (d > 180) d = 360 - d;
        System.out.printf("%.1f%n", d);
    }
}
