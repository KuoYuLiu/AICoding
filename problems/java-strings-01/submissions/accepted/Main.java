import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        System.out.println(s.length());
        System.out.println(s.charAt(0) + " " + s.charAt(s.length() - 1));
    }
}
