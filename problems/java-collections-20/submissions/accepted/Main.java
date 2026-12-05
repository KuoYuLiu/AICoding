import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeMap<String, TreeSet<String>> course = new TreeMap<>(), student = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            String s = sc.next(), c = sc.next();
            course.computeIfAbsent(c, k -> new TreeSet<>()).add(s);
            student.computeIfAbsent(s, k -> new TreeSet<>()).add(c);
        }
        for (Map.Entry<String, TreeSet<String>> e : course.entrySet())
            System.out.println(e.getKey() + " " + e.getValue().size() + ": " + String.join(" ", e.getValue()));
        String top = "";
        int most = 0;
        for (Map.Entry<String, TreeSet<String>> e : student.entrySet())
            if (e.getValue().size() > most) {
                most = e.getValue().size();
                top = e.getKey();
            }
        System.out.println(top + " " + most);
    }
}
