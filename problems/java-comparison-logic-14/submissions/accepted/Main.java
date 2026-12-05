import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int y1 = sc.nextInt(), m1 = sc.nextInt(), d1 = sc.nextInt(), y2 = sc.nextInt(), m2 = sc.nextInt(), d2 = sc.nextInt();
        boolean before = y1 < y2 || (y1 == y2 && (m1 < m2 || (m1 == m2 && d1 < d2)));
        boolean same = y1 == y2 && m1 == m2 && d1 == d2;
        System.out.println(same ? "same" : before ? "before" : "after");
    }
}
