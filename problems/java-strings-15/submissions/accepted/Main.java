import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] words = sc.nextLine().trim().split(" ");
        String a = sc.next(), b = sc.next();
        for (int i = 0; i < words.length; i++)
            if (words[i].equals(a)) words[i] = b;
        System.out.println(String.join(" ", words));
    }
}
