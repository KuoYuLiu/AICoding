import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        StringBuilder t = new StringBuilder();
        for (char c : s.toCharArray())
            if (Character.isLetter(c)) t.append(Character.toLowerCase(c));
        String a = t.toString();
        String b = t.reverse().toString();
        System.out.println(a.equals(b) ? "yes" : "no");
    }
}
