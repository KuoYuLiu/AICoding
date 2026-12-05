import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        String joined = a + "_" + b;
        System.out.println(joined);
        System.out.println(joined.length());
    }
}
