import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        if (a.equals(b)) System.out.println("same");
        else System.out.println(a.compareTo(b) < 0 ? a : b);
    }
}
