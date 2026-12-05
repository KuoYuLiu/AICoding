import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        PrintWriter out = new PrintWriter(new FileWriter("article.txt"));
        for (int i = 0; i < n; i++) out.println(sc.nextLine());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("article.txt"));
        TreeMap<String, Integer> cnt = new TreeMap<>();
        String line;
        while ((line = in.readLine()) != null) {
            for (String w : line.toLowerCase().split("[^a-z]+"))
                if (!w.isEmpty()) cnt.merge(w, 1, Integer::sum);
        }
        in.close();
        for (Map.Entry<String, Integer> e : cnt.entrySet()) System.out.println(e.getKey() + " " + e.getValue());
    }
}
