import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] words = sc.nextLine().trim().split("\\s+");
        int longest = 0;
        for (String w : words) longest = Math.max(longest, w.length());
        System.out.println(words.length + " " + longest);
    }
}
