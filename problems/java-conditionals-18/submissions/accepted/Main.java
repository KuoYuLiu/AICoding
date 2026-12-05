import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            String[] p = sc.next().split("-");
            int y = Integer.parseInt(p[0]), m = Integer.parseInt(p[1]), d = Integer.parseInt(p[2]);
            boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
            int[] md = {31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
            if (y < 1 || m < 1 || m > 12 || d < 1 || d > md[m - 1]) {
                System.out.println("invalid");
                continue;
            }
            int day = d;
            for (int i = 0; i < m - 1; i++) day += md[i];
            System.out.println(day);
        }
    }
}
