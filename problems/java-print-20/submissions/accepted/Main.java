import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = Integer.parseInt(sc.nextLine().trim());
        String title = sc.nextLine();
        if (title.length() > w) title = title.substring(0, w);
        System.out.println("=".repeat(w));
        System.out.println(" ".repeat((w - title.length()) / 2) + title);
        System.out.println("=".repeat(w));
    }
}
