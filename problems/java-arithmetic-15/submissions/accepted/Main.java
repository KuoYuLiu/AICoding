import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int y = sc.nextInt(), m = sc.nextInt(), d = sc.nextInt();
        if (m < 3) {
            m += 12;
            y--;
        }
        int k = y % 100, j = y / 100;
        int h = (d + 13 * (m + 1) / 5 + k + k / 4 + j / 4 + 5 * j) % 7;
        String[] names = {"Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"};
        System.out.println(names[h]);
    }
}
