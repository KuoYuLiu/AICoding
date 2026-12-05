import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        HashMap<Character, Integer> cnt = new HashMap<>();
        for (char c : s.toCharArray()) cnt.put(c, cnt.getOrDefault(c, 0) + 1);
        for (int i = 0; i < s.length(); i++)
            if (cnt.get(s.charAt(i)) == 1) {
                System.out.println(s.charAt(i) + " " + (i + 1));
                return;
            }
        System.out.println("none");
    }
}
