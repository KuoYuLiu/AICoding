using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Listener {
        public string Name, Topic;

        public Listener(string name, string topic) {
            Name = name;
            Topic = topic;
        }

        public abstract void OnEvent(string topic, long value);
    }

    class Printer : Listener {
        public Printer(string name, string topic) : base(name, topic) {}
        public override void OnEvent(string topic, long value) {
            Console.WriteLine(Name + " got " + topic + " " + value);
        }
    }

    class Summer : Listener {
        long total = 0;
        public Summer(string name, string topic) : base(name, topic) {}
        public override void OnEvent(string topic, long value) {
            total += value;
            Console.WriteLine(Name + " total " + total);
        }
    }

    class Alert : Listener {
        long limit;
        public Alert(string name, string topic, long limit) : base(name, topic) { this.limit = limit; }
        public override void OnEvent(string topic, long value) {
            if (value > limit) Console.WriteLine(Name + " ALERT " + value);
        }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        var subs = new List<Listener>();
        int q = NextInt();
        for (int i = 0; i < q; i++) {
            string cmd = Next();
            if (cmd == "sub") {
                string kind = Next(), name = Next(), topic = Next();
                if (kind == "printer") subs.Add(new Printer(name, topic));
                else if (kind == "summer") subs.Add(new Summer(name, topic));
                else subs.Add(new Alert(name, topic, NextLong()));
            } else if (cmd == "unsub") {
                string name = Next();
                int k = subs.FindIndex(l => l.Name == name);
                if (k < 0) Console.WriteLine("no such listener");
                else subs.RemoveAt(k);
            } else {
                string topic = Next();
                long value = NextLong();
                bool any = false;
                foreach (Listener l in subs) {
                    if (l.Topic == topic) {
                        l.OnEvent(topic, value);
                        any = true;
                    }
                }
                if (!any) Console.WriteLine("no subscribers");
            }
        }
    }
}
