import java.util.*;

public class Main {
    static boolean isLeap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    static int dayOfYear(String s) {
        if (!s.matches("\\d{4}-\\d{2}-\\d{2}")) throw new IllegalArgumentException("bad format: " + s);
        int y = Integer.parseInt(s.substring(0, 4)), m = Integer.parseInt(s.substring(5, 7)), d = Integer.parseInt(s.substring(8));
        if (m < 1 || m > 12) throw new IllegalArgumentException("bad month: " + s);
        int[] days = {31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        if (d < 1 || d > days[m - 1]) throw new IllegalArgumentException("bad day: " + s);
        int total = d;
        for (int i = 0; i < m - 1; i++) total += days[i];
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String s = sc.next();
            try {
                System.out.println(dayOfYear(s));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
