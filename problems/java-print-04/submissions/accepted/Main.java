import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String w = sc.next();
        String border = "*".repeat(w.length() + 4);
        System.out.println(border);
        System.out.println("* " + w + " *");
        System.out.println(border);
    }
}
