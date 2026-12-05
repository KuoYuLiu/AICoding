using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long evaluate(string line) {
        var st = new Stack<long>();
        foreach (string tok in line.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)) {
            if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
                if (st.Count < 2) throw new InvalidOperationException("stack underflow");
                long b = st.Pop(), a = st.Pop();
                if (tok == "/" && b == 0) throw new InvalidOperationException("division by zero");
                st.Push(tok == "+" ? a + b : tok == "-" ? a - b : tok == "*" ? a * b : a / b);
            } else {
                try {
                    st.Push(int.Parse(tok));
                } catch (FormatException) {
                    throw new InvalidOperationException("bad token: " + tok);
                }
            }
        }
        if (st.Count != 1) throw new InvalidOperationException(st.Count == 0 ? "stack underflow" : "too many values");
        return st.Pop();
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            try {
                Console.WriteLine(evaluate(Console.ReadLine() ?? ""));
            } catch (InvalidOperationException e) {
                Console.WriteLine(e.Message);
            }
        }
    }
}
