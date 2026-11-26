import { CardList as CardListComponent, CardListContext } from "@/components/composed/card-list/card-list";
import { CardContext, CardListCard } from "@/components/composed/card-list/card-list-card";

const CardList = Object.assign(CardListComponent, {
  Card: Object.assign(CardListCard, {
    Context: CardContext,
  }),
  Context: CardListContext,
});

export { CardList };
