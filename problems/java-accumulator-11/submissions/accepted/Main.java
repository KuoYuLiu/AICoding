import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), d = sc.nextLong(), t = sc.nextLong(), total = 0;
        int day = 0;
        while (total < t) {
            day++;
            total += a + (day - 1) * d;
        }
        System.out.println(day + " " + total);
    }
}
