import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<Integer> fs = new ArrayList<>();
        for (int i = 1; i <= n; i++)
            if (n % i == 0) fs.add(i);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < fs.size(); i++) sb.append(i > 0 ? " " : "").append(fs.get(i));
        System.out.println(sb);
        System.out.println(fs.size());
    }
}
