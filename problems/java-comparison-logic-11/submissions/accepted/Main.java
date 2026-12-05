import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        boolean up = false, low = false, dig = false;
        for (char ch : s.toCharArray()) {
            if (Character.isUpperCase(ch)) up = true;
            else if (Character.isLowerCase(ch)) low = true;
            else if (Character.isDigit(ch)) dig = true;
        }
        int k = (s.length() >= 8 ? 1 : 0) + (up ? 1 : 0) + (low ? 1 : 0) + (dig ? 1 : 0);
        System.out.println(k + " " + (k == 4 ? "strong" : k >= 2 ? "medium" : "weak"));
    }
}
