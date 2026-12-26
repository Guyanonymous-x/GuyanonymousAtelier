    /**
     * V11 PANELS AND ARCHES: the lists of plates and generators that can be put inside a panel or a doorway.
     * They are filled here, because only now all plates and generators are known. The lists themselves were made in v11-gen-panel-*.js.
     */
    PNL.lists.forEach(list => { const none = list.filter(o => o[0] === 'none'); list.length = 0; list.push(...none, ...pnlDesigns()); });
