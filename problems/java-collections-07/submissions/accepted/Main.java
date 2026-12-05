import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        HashMap<String, String> dict = new HashMap<>();
        for (int i = 0; i < n; i++) dict.put(sc.next(), sc.next());
        sc.nextLine();
        String[] words = sc.nextLine().trim().split(" ");
        for (int i = 0; i < words.length; i++)
            words[i] = dict.containsKey(words[i]) ? dict.get(words[i]) : "[" + words[i] + "]";
        System.out.println(String.join(" ", words));
    }
}
