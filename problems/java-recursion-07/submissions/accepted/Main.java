import java.util.*;

public class Main {
    static String rev(String s) {
        if (s.isEmpty()) return "";
        return rev(s.substring(1)) + s.charAt(0);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(rev(sc.next()));
    }
}
