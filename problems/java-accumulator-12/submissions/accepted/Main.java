import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        int up = 0, low = 0, other = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= 'A' && c <= 'Z') up++;
            else if (c >= 'a' && c <= 'z') low++;
            else other++;
        }
        System.out.println(up + " " + low + " " + other);
    }
}
