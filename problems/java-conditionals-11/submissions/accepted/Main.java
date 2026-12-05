import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int y = sc.nextInt(), m = sc.nextInt();
        if (m < 1 || m > 12) {
            System.out.println("invalid");
        } else if (m == 2) {
            boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
            System.out.println(leap ? 29 : 28);
        } else if (m == 4 || m == 6 || m == 9 || m == 11) {
            System.out.println(30);
        } else {
            System.out.println(31);
        }
    }
}
