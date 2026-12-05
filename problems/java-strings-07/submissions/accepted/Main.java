import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().toLowerCase();
        int count = 0;
        for (int i = 0; i < s.length(); i++)
            if ("aeiou".indexOf(s.charAt(i)) >= 0) count++;
        System.out.println(count);
    }
}
