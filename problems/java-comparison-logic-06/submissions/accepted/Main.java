import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        System.out.println(a.equals(b) ? "equal" : "different");
        int cmp = a.compareTo(b);
        System.out.println(cmp == 0 ? "same" : (cmp < 0 ? a : b));
    }
}
